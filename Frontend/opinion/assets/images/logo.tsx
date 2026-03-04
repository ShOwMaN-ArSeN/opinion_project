import * as React from "react"
import Svg, { Path } from "react-native-svg"
const Logo = (props) => (
  <Svg
    width={38}
    height={38}
    fill="none"
    viewBox="0 0 24 24"
    {...props}
  >
    <Path
      d="M22 10H12C9 10 6 8.5 6 6s2.5-4 5-2 3 4 3 16"
      stroke="#000"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
)
export default Logo