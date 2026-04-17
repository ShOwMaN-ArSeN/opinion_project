import { WebSocketGateway, WebSocketServer, OnGatewayConnection, ConnectedSocket, SubscribeMessage, MessageBody } from '@nestjs/websockets';
import { JwtService } from '@nestjs/jwt';
import { ChatService } from './chat.service';
import { Socket, Server } from 'socket.io'

@WebSocketGateway()
export class ChatGateway implements OnGatewayConnection {
  @WebSocketServer() server: Server = null as any;

  constructor(private readonly chatService: ChatService, private jwtService: JwtService) {}

  async handleConnection(client: Socket) {
    try {
      const token = client.handshake.headers['authorization']?.split(' ')[1];
      if (!token) {
        return client.disconnect();
      }
      const payload = await this.jwtService.verifyAsync(token);
      client.data.user = payload;
    } catch {
      client.disconnect();
    }
  }

  @SubscribeMessage('sendMessage')
  async handleMessage(@ConnectedSocket() client: Socket, @MessageBody() data: { chat_id: number; message_text: string }) {
    const message = await this.chatService.sendMessage(data.chat_id, client.data.user.sub, data.message_text);
    this.server.to(`chat_${data.chat_id}`).emit('newMessage', message);
  }

  @SubscribeMessage('newChat')
  async handleStartFirstChat(@ConnectedSocket() client: Socket, @MessageBody() data: { recipient_id: number; message_text: string }) {
    const createdData  = await this.chatService.createChatAndMessage(client.data.user.sub, data.recipient_id, data.message_text);
    const chat_id = createdData.chat_id;
    client.join(`chat_${chat_id}`);
    this.server.to(`chat_${chat_id}`).emit('newMessage', createdData); 
  }

  @SubscribeMessage('deleteMessage')
  async handleDeleteMessage(@ConnectedSocket() client: Socket, @MessageBody() data: { message_id: number }) {
    const userId = client.data.user.sub;
    const deletedMessage = await this.chatService.deleteMessage(data.message_id, userId);
    if (deletedMessage) {
      this.server.to(`chat_${deletedMessage.chat_id}`).emit('messageDeleted', {message_id: data.message_id.toString()});
    }
  }

  @SubscribeMessage('joinChat')
  handleJoinChat(@ConnectedSocket() client: Socket, @MessageBody() chat_id: number) {
    client.join(`chat_${chat_id}`);
  }
}
