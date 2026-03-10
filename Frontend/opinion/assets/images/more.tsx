import * as React from "react"
import Svg, { Path } from "react-native-svg"
const More = (props) => (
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
      d="M12 12h.01M8 12h.01M16 12h.01"
    />
  </Svg>
)
export default More