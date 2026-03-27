import * as React from "react"
import Svg, { Path } from "react-native-svg"
const Logo = (props) => (
  <Svg 
    width={36}
    height={36} 
    viewBox="0 0 220 220"
    {...props}
  >
    <Path
      fill="none"
      stroke="#000"
      strokeLinecap="round"
      strokeWidth={15}
      d="M110 40c50 0 70 30 70 70s-30 70-70 70-70-30-70-70 30-70 70-70c25 0 40 20 40 40s-15 30-40 30"
    />
  </Svg>

)
export default Logo