import * as React from "react"
import Svg, { Path } from "react-native-svg"
const EditPen = (props) => (
  <Svg
    width={24}
    height={24}
    fill="none"
    viewBox="0 0 24 24" 
    {...props}
  >
    <Path
      stroke="#000"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="m14 6 2.293-2.293a1 1 0 0 1 1.414 0l2.586 2.586a1 1 0 0 1 0 1.414L18 10m-4-4-9.707 9.707a1 1 0 0 0-.293.707V19a1 1 0 0 0 1 1h2.586a1 1 0 0 0 .707-.293L18 10m-4-4 4 4"
    />
  </Svg>
)
export default EditPen