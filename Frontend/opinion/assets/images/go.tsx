import * as React from "react"
import Svg, { Path } from "react-native-svg"
const Go = (props) => (
  <Svg
    width={22}
    height={22}
    fill="none"
    viewBox="0 0 24 24"
    {...props}
  >
    <Path
      stroke="#000"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="m10 7 5 5-5 5"
    />
  </Svg>
)
export default Go