// The game's global CSS now lives in real .css files (DEBT-16): Vite bundles, minifies and hot-reloads them.
import '../../styles/base.css';
import '../../styles/card-borders.css';
import '../../styles/carousel.css';
import '../../styles/auras.css';
import '../../styles/achievement-borders.css';

// shortcut: kept as an empty component so App.jsx does not change while it is being split (DEBT-04); once done,
// move these imports to main.jsx and delete this file with its <GlobalStyles /> in App.jsx.
const GlobalStyles = () => null;

export default GlobalStyles;
