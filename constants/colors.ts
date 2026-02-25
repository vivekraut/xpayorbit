const CBDC = {
  navy: "#080E24",
  navyMid: "#0D1635",
  navyLight: "#131D45",
  blue: "#1E4DD8",
  blueLight: "#2E5FEC",
  electric: "#3D7BFF",
  electricGlow: "rgba(61,123,255,0.25)",
  teal: "#00C9B1",
  tealGlow: "rgba(0,201,177,0.2)",
  gold: "#F5C842",
  goldGlow: "rgba(245,200,66,0.2)",
  red: "#FF4D6A",
  redGlow: "rgba(255,77,106,0.2)",
  green: "#00D68F",
  greenGlow: "rgba(0,214,143,0.2)",
  white: "#FFFFFF",
  offWhite: "#E8EDF8",
  muted: "rgba(232,237,248,0.5)",
  border: "rgba(255,255,255,0.08)",
  card: "rgba(255,255,255,0.05)",
  cardBright: "rgba(255,255,255,0.08)",
};

export default {
  light: {
    text: CBDC.white,
    background: CBDC.navy,
    tint: CBDC.electric,
    tabIconDefault: "rgba(232,237,248,0.4)",
    tabIconSelected: CBDC.electric,
  },
  ...CBDC,
};
