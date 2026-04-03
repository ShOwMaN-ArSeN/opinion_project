import * as React from "react"
import Svg, { Path } from "react-native-svg"
const Unrepost = (props) => (
  <Svg
    width={props}
    height={props}
    fill="none"
    viewBox="0 0 24 24"
    {...props}
  >
    <Path
      fill="#0F1729"
      fillRule="evenodd"
      d="M16.707 7.293a1 1 0 0 1 0 1.414L8.414 17a2 2 0 0 1-2.828 0l.707-.707-.707.707-3.293-3.293a1 1 0 1 1 1.414-1.414L7 15.586l8.293-8.293a1 1 0 0 1 1.414 0Zm5 0a1 1 0 0 1 0 1.414l-9 9a1 1 0 0 1-1.414-1.414l9-9a1 1 0 0 1 1.414 0Z"
      clipRule="evenodd"
    />
  </Svg>
)
export default Unrepost