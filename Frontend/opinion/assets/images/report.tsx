import * as React from "react"
import Svg, { Path } from "react-native-svg"
const Report = (props) => (
  <Svg
    width={props}
    height={props}
    fill="none"
    viewBox="0 0 24 24"
    {...props}
  >
    <Path
      stroke="red"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M19 4H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h3.188c1 0 1.812.811 1.812 1.812 0 .808.976 1.212 1.547.641l1.867-1.867A2 2 0 0 1 14.828 18H19a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2z"
    />
    <Path
      d="M12 7.8V11.8"
      stroke="red"
      strokeWidth={2}
      strokeLinecap="round"
    />
    <Path
      d="M12 14.8V14.81"
      stroke="red"
      strokeWidth={2}
      strokeLinecap="round"
    />
  </Svg>
)
export default Report