// A demo barcode. It only draws QR-looking picture; it is not real, scannable code.

const FakeQR = () => {
    const N = 21;
    const finders = [
        [0, 0],
        [0, N - 7],
        [N - 7, 0],
    ]; // the three big corner squares
    
    const nearFinder = (r, c) => 
        finders.some(
            ([fr, fc]) => r >= fr - 1 && r <= fr + 7 && c >= fc - 1 && c <= fc + 7,
        );

    let x = 7; // fixed seed -> the picture is always the same

    const rnd = () => (x = (x * 9301 + 49297) % 233280) / 233280;

    const dots = [];

    for (let r = 0; r < N; r++) 
        for (let c = 0; c < N; c++) 
            if (!nearFinder(r, c) && rnd() < 0.5)
                dots.push(<rect key={r + "-" + c} x={c} y={r} width="1" height="1"/>);

    

  return (
    <svg    
        viewBox={`0 0 ${N} ${N}`}
        width="100%"
        fill="#12263A"
        aria-label="Demo QR Code"
    >
        {dots}
        {finders.map(([r, c]) => (
            <g key={r + "," + c}>
                <rect x={c} y={r} width="7" height="7"/>
                <rect x={c + 1} y={r + 1} width="5" height="5" fill="#fff"/>
                <rect x={c + 2} y={r + 2} width="3" height="3"/>
            </g>
        ) )}
    </svg>
  )
}

export default FakeQR;