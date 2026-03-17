// 选课记录
export interface CourseEnrollment {
  id: string;
  userId: string;
  courseId: string;
  enrolledAt: number;
  progress: number; // 0-100
  status: 'active' | 'completed' | 'dropped';
  lastAccessedAt: number;
}

// 选课记录存储
export interface EnrollmentStore {
  enrollments: Record<string, CourseEnrollment>;
}
