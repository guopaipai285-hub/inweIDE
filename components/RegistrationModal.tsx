import React, { useState } from 'react';
import { User, UserRole } from '../types';
import RoleSelectionModal, { AuthSelection } from './RoleSelectionModal';
import StudentRegistrationForm from './StudentRegistrationForm';
import TeacherRegistrationForm from './TeacherRegistrationForm';
import AdminLoginForm from './AdminLoginForm';
import UserLoginForm from './UserLoginForm';

type RegistrationStep =
  | 'role-selection'
  | 'student-login'
  | 'student-register'
  | 'teacher-login'
  | 'teacher-register'
  | 'admin-login';

export const RegistrationModal: React.FC<{
  onSubmit: (user: User) => void;
  onClose?: () => void;
}> = ({ onSubmit, onClose }) => {
  const [step, setStep] = useState<RegistrationStep>('role-selection');

  const handleRoleSelect = (selection: AuthSelection) => {
    setStep(selection);
  };

  const handleBack = () => {
    setStep('role-selection');
  };

  if (step === 'role-selection') {
    return <RoleSelectionModal onSelectRole={handleRoleSelect} onClose={onClose} />;
  }

  if (step === 'student-login') {
    return <UserLoginForm role={UserRole.STUDENT} onSubmit={onSubmit} onBack={handleBack} />;
  }

  if (step === 'student-register') {
    return <StudentRegistrationForm onSubmit={onSubmit} onBack={handleBack} />;
  }

  if (step === 'teacher-login') {
    return <UserLoginForm role={UserRole.TEACHER} onSubmit={onSubmit} onBack={handleBack} />;
  }

  if (step === 'teacher-register') {
    return <TeacherRegistrationForm onSubmit={onSubmit} onBack={handleBack} />;
  }

  if (step === 'admin-login') {
    return <AdminLoginForm onSuccess={onSubmit} onBack={handleBack} />;
  }

  return null;
};
