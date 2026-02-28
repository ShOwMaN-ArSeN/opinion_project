import * as React from "react"
import Svg, { Path } from "react-native-svg"
const Analitycs = (props) => (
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
      d="M8 16v-5m4 5V8m4 8v-2m2-10H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2z"
    />
  </Svg>
)
export default Analitycs