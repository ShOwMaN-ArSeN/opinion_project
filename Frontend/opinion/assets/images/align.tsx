import * as React from "react"
import Svg, { Path } from "react-native-svg"
const Align = (props) => (
    <Svg
    width={29}
    height={29}
    fill="none"
    viewBox="0 0 24 24"
    {...props}
  >
    <Path
      stroke="#000"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M6 8h12M6 12h12M6 16h12"
    />
  </Svg>
)
export default Align