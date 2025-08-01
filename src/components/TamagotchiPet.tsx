import React, { useState, useEffect } from 'react';
interface TamagotchiPetProps {
  isWorking: boolean;
  workTime: number; 
}
export const TamagotchiPet: React.FC<TamagotchiPetProps> = ({ isWorking, workTime }) => {
  const [happiness, setHappiness] = useState(3); 
  useEffect(() => {
    const minutes = Math.floor(workTime / 60);
    if (isWorking) {
      if (minutes > 25) {
        setHappiness(5); 
      } else if (minutes > 15) {
        setHappiness(4);
      } else if (minutes > 5) {
        setHappiness(3);
      }
    } else {
      if (minutes > 60) {
        setHappiness(2); 
      } else if (minutes > 30) {
        setHappiness(1);
      }
    }
  }, [isWorking, workTime]);
  const getAnimationClass = () => {
    return 'pet-idle'; 
  };
  return (
    <div className="relative flex flex-col items-center">
      {}
      <div className={`pet-container ${getAnimationClass()}`}>
        <div className="pet-grid">
          {}
          <div className="pet-row">
            <div className="pixel"></div>
            <div className="pixel"></div>
            <div className="pixel filled"></div>
            <div className="pixel filled"></div>
            <div className="pixel filled"></div>
            <div className="pixel filled"></div>
            <div className="pixel"></div>
            <div className="pixel"></div>
          </div>
          {}
          <div className="pet-row">
            <div className="pixel"></div>
            <div className="pixel filled"></div>
            <div className="pixel"></div>
            <div className="pixel"></div>
            <div className="pixel"></div>
            <div className="pixel"></div>
            <div className="pixel filled"></div>
            <div className="pixel"></div>
          </div>
          {}
          <div className="pet-row">
            <div className="pixel filled"></div>
            <div className="pixel"></div>
            <div className="pixel"></div>
            <div className="pixel"></div>
            <div className="pixel"></div>
            <div className="pixel"></div>
            <div className="pixel"></div>
            <div className="pixel filled"></div>
          </div>
          {}
          <div className="pet-row">
            <div className="pixel filled"></div>
            <div className="pixel filled"></div>
            <div className="pixel"></div>
            <div className="pixel"></div>
            <div className="pixel"></div>
            <div className="pixel"></div>
            <div className="pixel filled"></div>
            <div className="pixel filled"></div>
          </div>
          {}
          <div className="pet-row">
            <div className="pixel filled"></div>
            <div className="pixel"></div>
            <div className="pixel"></div>
            <div className="pixel"></div>
            <div className="pixel"></div>
            <div className="pixel"></div>
            <div className="pixel"></div>
            <div className="pixel filled"></div>
          </div>
          {}
          <div className="pet-row">
            <div className="pixel filled"></div>
            <div className="pixel"></div>
            <div className="pixel"></div>
            <div className="pixel"></div>
            <div className="pixel"></div>
            <div className="pixel"></div>
            <div className="pixel"></div>
            <div className="pixel filled"></div>
          </div>
          {}
          <div className="pet-row">
            <div className="pixel"></div>
            <div className="pixel filled"></div>
            <div className="pixel filled"></div>
            <div className="pixel filled"></div>
            <div className="pixel filled"></div>
            <div className="pixel filled"></div>
            <div className="pixel filled"></div>
            <div className="pixel"></div>
          </div>
        </div>
        {}
        {happiness === 5 && isWorking && (
          <div className="pet-effect heart">♥</div>
        )}
        {!isWorking && happiness <= 2 && (
          <div className="pet-effect sleep">zzz</div>
        )}
        {}
      </div>
      {}
      {}
    </div>
  );
};


