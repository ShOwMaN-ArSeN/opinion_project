import * as React from "react"
import Svg, { Path } from "react-native-svg"
const Chats = ({ fill = "#ffffff", stroke = "#000", ...props }) => (
  <Svg
    width={29}
    height={29}
    fill={fill}
    viewBox="0 0 24 24"
    {...props}
  >
    <Path
        stroke="#000"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M5 5h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"
      />
      <Path
        stroke={stroke}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="m7 9 3.75 3a2 2 0 0 0 2.5 0L17 9"
      />
  </Svg>
)
export default Chats