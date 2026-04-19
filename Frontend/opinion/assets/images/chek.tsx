import * as React from "react"
import Svg, { Path } from "react-native-svg"
const Chek = (props) => (
  <Svg
    width={24}
    height={24}
    fill="#6e6e6e"
    {...props}
  >
    <Path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm-2 15.414-4.707-4.707 1.414-1.414L10 14.586l7.293-7.293 1.414 1.414L10 17.414z" />
  </Svg>
)
export default Chek