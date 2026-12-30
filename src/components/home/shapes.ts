/* Artwork the swarm forms. White prints as a full dot, grey as a smaller one, black as none. */
const svg = (body: string) =>
  'data:image/svg+xml,' + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400"><defs><radialGradient id="g" cx=".36" cy=".3" r=".85"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#ccc"/><stop offset="1" stop-color="#3c3c3c"/></radialGradient></defs><g stroke-linecap="round" stroke-linejoin="round" fill="none">${body}</g></svg>`)

export const SHAPES = {
  heart: svg(`
    <path d="M136 200V62" stroke="#888" stroke-width="34"/>
    <path d="M222 190C214 120 206 70 250 66C292 64 300 96 298 140" stroke="#000" stroke-width="56"/>
    <path d="M222 190C214 120 206 70 250 66C292 64 300 96 298 140" stroke="#fff" stroke-width="40"/>
    <path d="M228 58V22M254 50V14M280 58V26" stroke="#ddd" stroke-width="15"/>
    <path d="M250 200C246 150 200 130 96 140" stroke="#000" stroke-width="50"/>
    <path d="M250 200C246 150 200 130 96 140M236 160C270 146 310 148 338 156" stroke="#b5b5b5" stroke-width="32"/>
    <path d="M112 196C82 246 104 316 168 356C204 380 238 388 254 372C306 334 340 262 324 206C314 168 274 158 236 172C196 148 136 152 112 196Z" fill="url(#g)" stroke="#000" stroke-width="8"/>
    <path d="M214 172C236 226 212 284 246 362M226 232C256 236 278 256 288 286M222 280C196 286 178 306 172 330M206 172C176 190 150 196 126 226" stroke="#000" stroke-width="9"/>`),
  brain: svg(`
    <path d="M232 262C246 300 240 336 226 376" stroke="#999" stroke-width="32"/>
    <path d="M232 280C262 262 330 262 336 286C338 316 280 330 250 312Z" fill="#aaa"/>
    <path d="M262 290L322 284M262 302L316 300" stroke="#000" stroke-width="6"/>
    <path d="M62 210C36 176 54 130 90 122C94 80 144 54 184 70C222 42 284 54 302 90C346 98 370 146 350 186C366 226 330 262 286 254C256 278 204 276 184 252C144 274 74 256 62 210Z" fill="url(#g)"/>
    <path d="M184 72C168 98 186 118 206 116M206 116C236 110 250 132 238 152M92 124C112 122 130 136 124 158M124 158C116 178 88 178 78 168M302 92C284 98 276 118 290 134M290 134C314 140 322 160 310 176M350 186C330 186 318 196 318 212M184 252C178 226 200 212 222 220M222 220C252 228 274 212 270 188M150 98C140 112 148 124 160 128M64 208C92 200 118 208 130 226M160 176C176 160 206 166 210 184M240 86C250 80 264 82 270 90" stroke="#000" stroke-width="10"/>`),
  bones: svg(`
    <g transform="rotate(38 200 200)">
      <path d="M176 110C178 180 178 220 176 290H224C222 220 222 180 224 110Z" fill="url(#g)"/>
      <path d="M200 116C176 128 134 112 138 74C142 38 186 34 200 62C214 34 258 38 262 74C266 112 224 128 200 116Z" fill="#fff"/>
      <path d="M200 284C176 272 134 288 138 326C142 362 186 366 200 338C214 366 258 362 262 326C266 288 224 272 200 284Z" fill="#c4c4c4"/>
      <path d="M214 132C216 180 216 220 214 268" stroke="#333" stroke-width="10"/>
    </g>`),
  eyes: svg(`
    <path d="M22 208C96 96 304 96 378 208C304 314 96 314 22 208Z" fill="#8a8a8a"/>
    <circle cx="200" cy="204" r="88" fill="#000"/>
    <circle cx="200" cy="204" r="78" fill="url(#g)"/>
    <g stroke="#000" stroke-width="5">${Array.from({ length: 20 }, (_, i) => { const a = (i * Math.PI) / 10; return `<path d="M${200 + 50 * Math.cos(a)} ${204 + 50 * Math.sin(a)}L${200 + 72 * Math.cos(a)} ${204 + 72 * Math.sin(a)}"/>` }).join('')}</g>
    <circle cx="200" cy="204" r="38" fill="#000"/>
    <circle cx="180" cy="180" r="17" fill="#fff"/>
    <path d="M14 190C92 66 308 66 386 190" stroke="#fff" stroke-width="20"/>
    <path d="M60 124L36 92M110 92L94 54M166 74L160 34M234 74L240 34M290 92L306 54M340 124L364 92" stroke="#fff" stroke-width="13"/>`),
  ears: svg(`
    <path d="M128 132C138 36 300 24 312 146C318 214 272 232 262 282C250 350 190 382 158 342C138 316 154 292 146 258C136 222 122 180 128 132Z" fill="url(#g)"/>
    <path d="M160 160C158 78 280 70 278 152C276 202 236 214 228 262C222 300 200 318 186 306" stroke="#000" stroke-width="15"/>
    <path d="M188 178C196 134 246 138 240 176C234 206 198 204 196 238" stroke="#000" stroke-width="13"/>
    <path d="M168 210C184 214 188 232 176 246" stroke="#000" stroke-width="16"/>`),
  kids: svg(`
    <circle cx="126" cy="84" r="40" fill="#fff"/><circle cx="274" cy="84" r="40" fill="#bbb"/>
    <circle cx="126" cy="84" r="19" fill="#000"/><circle cx="274" cy="84" r="19" fill="#000"/>
    <ellipse cx="96" cy="276" rx="30" ry="48" transform="rotate(32 96 276)" fill="#ddd"/><ellipse cx="304" cy="276" rx="30" ry="48" transform="rotate(-32 304 276)" fill="#777"/>
    <ellipse cx="146" cy="360" rx="46" ry="32" fill="#ddd"/><ellipse cx="254" cy="360" rx="46" ry="32" fill="#888"/>
    <ellipse cx="200" cy="294" rx="82" ry="80" fill="url(#g)" stroke="#000" stroke-width="8"/>
    <ellipse cx="200" cy="306" rx="44" ry="46" stroke="#000" stroke-width="7"/>
    <ellipse cx="200" cy="146" rx="100" ry="88" fill="url(#g)" stroke="#000" stroke-width="9"/>
    <ellipse cx="200" cy="178" rx="42" ry="32" fill="#fff" stroke="#000" stroke-width="7"/>
    <circle cx="158" cy="134" r="11" fill="#000"/><circle cx="242" cy="134" r="11" fill="#000"/>
    <ellipse cx="200" cy="166" rx="14" ry="10" fill="#000"/><path d="M200 176V190M186 194C194 200 206 200 214 194" stroke="#000" stroke-width="6"/>`),
} as const

export type ShapeId = keyof typeof SHAPES
