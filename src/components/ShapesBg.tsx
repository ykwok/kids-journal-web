export default function ShapesBg() {
  const shapes = [
    { type: 'circle', size: 56, x: '8%', y: '12%', color: 'bg-greenLight', delay: 0, rotate: 0 },
    { type: 'circle', size: 36, x: '85%', y: '8%', color: 'bg-blueLight', delay: 0.8, rotate: 15 },
    { type: 'square', size: 28, x: '75%', y: '30%', color: 'bg-orangeLight', delay: 1.5, rotate: 30 },
    { type: 'circle', size: 44, x: '12%', y: '55%', color: 'bg-purpleLight', delay: 0.4, rotate: 45 },
    { type: 'square', size: 32, x: '90%', y: '65%', color: 'bg-yellowLight', delay: 1.2, rotate: 60 },
    { type: 'circle', size: 24, x: '50%', y: '85%', color: 'bg-greenLight', delay: 2, rotate: 75 },
    { type: 'triangle', size: 30, x: '35%', y: '15%', color: 'bg-orangeLight', delay: 0.6, rotate: 90 },
    { type: 'circle', size: 20, x: '65%', y: '50%', color: 'bg-blueLight', delay: 1.8, rotate: 105 },
  ];

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      {shapes.map((s, i) => (
        <div
          key={i}
          className={`absolute ${s.color} opacity-60`}
          style={{
            left: s.x,
            top: s.y,
            width: s.size,
            height: s.size,
            borderRadius: s.type === 'circle' ? '50%' : s.type === 'square' ? '8px' : '0',
            clipPath: s.type === 'triangle' ? 'polygon(50% 0%, 0% 100%, 100% 100%)' : undefined,
            animation: `floatShape ${4 + i * 0.5}s ease-in-out infinite`,
            animationDelay: `${s.delay}s`,
            transform: `rotate(${i * 15}deg)`,
          }}
        />
      ))}
    </div>
  );
}