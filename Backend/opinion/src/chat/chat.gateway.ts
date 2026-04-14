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

  @SubscribeMessage('joinChat')
  handleJoinChat(@ConnectedSocket() client: Socket, @MessageBody() chat_id: number) {
    client.join(`chat_${chat_id}`);
  }
}
