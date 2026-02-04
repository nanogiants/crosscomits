const WELCOME_MODAL_KEY = 'crosscom-welcome-modal-shown';

export const useWelcomeModal = () => {
  // DISABLED: WelcomeModal content has been moved to OnboardingCarousel
  const closeWelcomeModal = () => {
    localStorage.setItem(WELCOME_MODAL_KEY, 'true');
  };

  return {
    showWelcomeModal: false, // Always disabled
    closeWelcomeModal,
  };
};
