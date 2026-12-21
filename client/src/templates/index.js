import RedTemplate from './RedTemplate.jsx'
import CreamTemplate from './CreamTemplate.jsx'
import GridTemplate from './GridTemplate.jsx'
import BlueTemplate from './BlueTemplate.jsx'
import WarmTemplate from './WarmTemplate.jsx'

// To add a template, make its component and add it here.
// `hasSubtitle` is false when the design has no place for one.
export const TEMPLATES = [
  { id: 'red', name: 'Red', Component: RedTemplate, hasSubtitle: true },
  { id: 'cream', name: 'Cream', Component: CreamTemplate, hasSubtitle: true },
  { id: 'grid', name: 'Plain grid', Component: GridTemplate, hasSubtitle: false },
  { id: 'blue', name: 'Blue list', Component: BlueTemplate, hasSubtitle: true },
  { id: 'warm', name: 'Warm', Component: WarmTemplate, hasSubtitle: true },
]
