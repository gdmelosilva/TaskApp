import React from 'react';
interface DigitalTimerProps {
  time: string; 
}
export const DigitalTimer: React.FC<DigitalTimerProps> = ({ time }) => {
  const digitPatterns: { [key: string]: boolean[][] } = {
    '0': [
      [false, true, true, true, false],
      [true, false, false, false, true],
      [true, false, false, false, true],
      [true, false, false, false, true],
      [true, false, false, false, true],
      [true, false, false, false, true],
      [false, true, true, true, false]
    ],
    '1': [
      [false, false, true, false, false],
      [false, true, true, false, false],
      [false, false, true, false, false],
      [false, false, true, false, false],
      [false, false, true, false, false],
      [false, false, true, false, false],
      [false, true, true, true, false]
    ],
    '2': [
      [false, true, true, true, false],
      [true, false, false, false, true],
      [false, false, false, false, true],
      [false, false, true, true, false],
      [false, true, false, false, false],
      [true, false, false, false, false],
      [true, true, true, true, true]
    ],
    '3': [
      [false, true, true, true, false],
      [true, false, false, false, true],
      [false, false, false, false, true],
      [false, false, true, true, false],
      [false, false, false, false, true],
      [true, false, false, false, true],
      [false, true, true, true, false]
    ],
    '4': [
      [false, false, false, true, false],
      [false, false, true, true, false],
      [false, true, false, true, false],
      [true, false, false, true, false],
      [true, true, true, true, true],
      [false, false, false, true, false],
      [false, false, false, true, false]
    ],
    '5': [
      [true, true, true, true, true],
      [true, false, false, false, false],
      [true, false, false, false, false],
      [true, true, true, true, false],
      [false, false, false, false, true],
      [true, false, false, false, true],
      [false, true, true, true, false]
    ],
    '6': [
      [false, true, true, true, false],
      [true, false, false, false, true],
      [true, false, false, false, false],
      [true, true, true, true, false],
      [true, false, false, false, true],
      [true, false, false, false, true],
      [false, true, true, true, false]
    ],
    '7': [
      [true, true, true, true, true],
      [false, false, false, false, true],
      [false, false, false, true, false],
      [false, false, true, false, false],
      [false, true, false, false, false],
      [false, true, false, false, false],
      [false, true, false, false, false]
    ],
    '8': [
      [false, true, true, true, false],
      [true, false, false, false, true],
      [true, false, false, false, true],
      [false, true, true, true, false],
      [true, false, false, false, true],
      [true, false, false, false, true],
      [false, true, true, true, false]
    ],
    '9': [
      [false, true, true, true, false],
      [true, false, false, false, true],
      [true, false, false, false, true],
      [false, true, true, true, true],
      [false, false, false, false, true],
      [true, false, false, false, true],
      [false, true, true, true, false]
    ],
    ':': [
      [false, false, false, false, false],
      [false, false, true, false, false],
      [false, false, false, false, false],
      [false, false, false, false, false],
      [false, false, false, false, false],
      [false, false, true, false, false],
      [false, false, false, false, false]
    ]
  };
  const renderCharacter = (char: string, index: number) => {
    const pattern = digitPatterns[char];
    if (!pattern) return null;
    return (
      <div key={index} className="digital-char">
        {pattern.map((row, rowIndex) => (
          <div key={rowIndex} className="digital-row">
            {row.map((pixel, pixelIndex) => (
              <div 
                key={pixelIndex} 
                className={`digital-pixel ${pixel ? 'filled' : ''}`}
              />
            ))}
          </div>
        ))}
      </div>
    );
  };
  return (
    <div className="digital-timer">
      {time.split('').map((char, index) => renderCharacter(char, index))}
    </div>
  );
};

