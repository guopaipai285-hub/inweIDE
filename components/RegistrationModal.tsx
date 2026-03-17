import React, { useState } from 'react';
import { User } from '../types';
import RoleSelectionModal from './RoleSelectionModal';
import StudentRegistrationForm from './StudentRegistrationForm';
import TeacherRegistrationForm from './TeacherRegistrationForm';
import AdminLoginForm from './AdminLoginForm';

type RegistrationStep = 'role-selection' | 'student-form' | 'teacher-form' | 'admin-login';

export const RegistrationModal: React.FC<{
  onSubmit: (user: User) => void;
  onClose?: () => void;
}> = ({ onSubmit, onClose }) => {
  const [step, setStep] = useState<RegistrationStep>('role-selection');

  const handleRoleSelect = (role: 'student' | 'teacher' | 'admin') => {
    if (role === 'student') {
      setStep('student-form');
    } else if (role === 'teacher') {
      setStep('teacher-form');
    } else if (role === 'admin') {
      setStep('admin-login');
    }
  };

  const handleBack = () => {
    setStep('role-selection');
  };

  if (step === 'role-selection') {
    return <RoleSelectionModal onSelectRole={handleRoleSelect} onClose={onClose} />;
  }

  if (step === 'student-form') {
    return <StudentRegistrationForm onSubmit={onSubmit} onBack={handleBack} />;
  }

  if (step === 'teacher-form') {
    return <TeacherRegistrationForm onSubmit={onSubmit} onBack={handleBack} />;
  }

  if (step === 'admin-login') {
    return <AdminLoginForm onSuccess={onSubmit} onBack={handleBack} />;
  }

  return null;
};
