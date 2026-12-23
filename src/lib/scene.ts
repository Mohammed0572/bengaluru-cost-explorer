export const palettes = [
  ["#f6dfc0", "#ff9d33", "#1e5847", "#87a94f", "#c65737", "#ffcb89", "COFFEE"],
  ["#d8e8f2", "#ffba42", "#25565a", "#77aa91", "#b5614c", "#efd2a5", "DARSHINI"],
  ["#ede0fa", "#ff9762", "#433e63", "#a47cbc", "#bf6747", "#ffc489", "BAKERY"],
  ["#cfe8e5", "#ffce61", "#195862", "#69ac94", "#b36140", "#ffdb92", "CHAI"],
  ["#fee1dc", "#f89440", "#225252", "#849d66", "#ba5344", "#ffcd9f", "CANTEEN"],
  ["#dedcf4", "#ffbc51", "#2c4f52", "#7c9d91", "#ab4c3b", "#ffca90", "CAFE"],
];
export const ink = "#242d35";

// Key the artwork to stable listing fields, independent of the page or sort order.
export function sceneVariant(key: string) {
  let hash = 0;
  for (const char of key) hash = (Math.imul(hash, 31) + char.charCodeAt(0)) >>> 0;
  // The low bits tend to repeat for similar floor areas ending in 00.
  return hash >>> 5;
}
