import * as React from "react"
import Svg, { Path, Circle } from "react-native-svg"
const BlockProfile = (props) => (
  <Svg
    width={props}
    height={props}
    fill="none"
    viewBox="0 0 24 24"
    {...props}
  >
    <Path
      stroke="#000"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M18.364 5.636A9 9 0 1 1 5.636 18.364M18.364 5.636A9 9 0 1 0 5.636 18.364M18.364 5.636 5.636 18.364"
    />
  </Svg>
)
export default BlockProfile