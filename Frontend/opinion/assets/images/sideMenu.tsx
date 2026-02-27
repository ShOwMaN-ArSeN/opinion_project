import * as React from "react"
import Svg, { Path } from "react-native-svg"
const SideMenu = (props) => (
  <Svg
    width={31}
    height={31}
    fill="none"
    viewBox="0 0 24 24"
    {...props}
  >
    <Path
      stroke="#000"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M5 8h14M5 12h14M5 16h6"
    />
  </Svg>
)
export default SideMenu