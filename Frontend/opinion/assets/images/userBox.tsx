import * as React from "react"
import Svg, { Path, Circle, Rect } from "react-native-svg"
const UserBox = (props) => (
  <Svg
    width={29}
    height={29}
    fill="none"
    viewBox="0 0 24 24"
    {...props}
  >
    <Circle
      cx={12}
      cy={10}
      r={3}
      stroke="#000"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
    />
    <Path
      stroke="#000"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M17 17c0-2.21-2.239-4-5-4s-5 1.79-5 4"
    />
    <Rect
      width={18}
      height={18}
      x={3}
      y={3}
      stroke="#000"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      rx={3}
    />
  </Svg>
)
export default UserBox