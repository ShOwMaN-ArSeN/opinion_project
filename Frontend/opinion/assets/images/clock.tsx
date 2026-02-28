import * as React from "react"
import Svg, { Path, Circle } from "react-native-svg"
const Clock = (props) => (
  <Svg
    width={29}
    height={29}
    fill="none"
    viewBox="0 0 24 24"
    {...props}
  >
    <Circle
      cx={12}
      cy={12}
      r={9}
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
      d="M12 7v3.764a2 2 0 0 0 1.106 1.789L16 14"
    />
  </Svg>
)
export default Clock