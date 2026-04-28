import { useSelector } from 'react-redux';
import { RootState } from '../store';

export const useNotifications = () => {
  const { crisisFlag, emergencyDetected } = useSelector((state: RootState) => state.chat);

  return {
    crisisFlag,
    emergencyDetected,
    hasCrisis: crisisFlag > 0,
    hasEmergency: emergencyDetected,
  };
};

export default useNotifications;
