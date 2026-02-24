import * as React from "react"
import Svg, { Path, Circle  } from "react-native-svg"
const Profile = (props) => (
  <Svg
    width={29}
    height={29}
    fill="none"
    viewBox="0 0 24 24"
    {...props}
  >
    <Circle
      cx={12}
      cy={8}
      r={4}
      stroke="#000"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
    />
    <Path
      stroke="#000"
      strokeWidth={2}
      d="M20 21a8 8 0 1 0-16 0m16 0a8 8 0 1 0-16 0"
    />
  </Svg>
)
export default Profile