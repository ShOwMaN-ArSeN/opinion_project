import * as React from "react"
import Svg, { Path } from "react-native-svg"
const Send = (props) => (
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
      d="m6 12-3 9 18-9L3 3l3 9zm0 0h6"
    />
  </Svg>
)
export default Send