import {
  ToastMessage,
  useToastStore
} from "~community/common/store/toastStore";

interface UseToast {
  setToastMessage: (toast: ToastMessage) => void;
  closeToast: () => void;
}

const useToast = (): UseToast => {
  const setToastMessage = useToastStore((state) => state.setToastMessage);
  const closeToast = useToastStore((state) => state.closeToast);

  return { setToastMessage, closeToast };
};

export default useToast;
