import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../store';
import { medicationService, adherenceService } from '../services/medication.service';
import { setMedications, addMedication, updateMedication, deleteMedication, setLoading, setError, setStreak, setTodayStats, setAdherenceLogs } from '../store/medicationSlice';
import toast from 'react-hot-toast';

export function useMedications() {
  const dispatch = useDispatch();
  const state = useSelector((s: RootState) => s.medications);

  const fetchMedications = async () => {
    try {
      dispatch(setLoading(true));
      const res = await medicationService.getAll();
      if (res.data.success) dispatch(setMedications(res.data.data));
    } catch (e) {
      dispatch(setError('Failed to load medications'));
    } finally {
      dispatch(setLoading(false));
    }
  };

  const createMedication = async (data: any) => {
    try {
      const res = await medicationService.create(data);
      if (res.data.success) {
        dispatch(addMedication(res.data.data));
        toast.success('Medication added!');
      }
    } catch (e) {
      toast.error('Failed to add medication');
    }
  };

  const removeMedication = async (id: string) => {
    try {
      await medicationService.delete(id);
      dispatch(deleteMedication(id));
      toast.success('Medication removed');
    } catch (e) {
      toast.error('Failed to remove medication');
    }
  };

  const logAdherence = async (data: any) => {
    try {
      await adherenceService.log(data);
      toast.success('Dose logged!');
    } catch (e) {
      toast.error('Failed to log dose');
    }
  };

  const fetchStreak = async () => {
    try {
      const res = await adherenceService.getStreak();
      if (res.data.success) dispatch(setStreak(res.data.data.currentStreak));
    } catch (e) { /* silent */ }
  };

  return { ...state, fetchMedications, createMedication, removeMedication, logAdherence, fetchStreak };
}
