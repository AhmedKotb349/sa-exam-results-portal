// Logo.jsx: the Natiga emblem, drawn as a vector (public/natiga-mark.svg): an answer sheet whose marked bubbles
// form a tick, a graduation cap, a teal orbit ring and a gold seal that certifies the result. Sharp at any size.
export default function Logo({ size = 48 }) {
  return <img className="logo" src="/natiga-mark.svg" width={size} height={size} alt="Natiga logo" />;
}
