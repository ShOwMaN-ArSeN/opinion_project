import * as React from "react";
import Svg, { Path, Circle } from "react-native-svg";

const Look = ({ fill = "#ffffff", stroke = "#000", ...props }) => {
  return (
    <Svg 
      width={29} 
      height={29}   
      viewBox="0 0 24 24" 
      fill="none"
      {...props}
    >
      <Circle
        cx={11}
        cy={11}
        r={7}
        fill={fill}
        stroke="#000"
        strokeWidth={2}
        {...props}
      />
      <Path
        d="M16 16 L20 20"
        stroke="#000"
        strokeWidth={2}
        strokeLinecap="round"
      />
      <Path
        d="M8 11 A3 3 0 0 1 14 11"
        stroke={stroke}
        strokeWidth={2}
        strokeLinecap="round"
        transform="rotate(30 11 11)"
      />
    </Svg>
  );
};

export default Look;