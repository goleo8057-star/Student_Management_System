function resource(table, primaryKey, columns, booleanColumns = []) {
  return { table, primaryKey, columns, booleanColumns }
}

export const resources = {
  departments: resource('DEPARTMENT', 'dept_id', {
    dept_id: 'dept_id',
    student_name: 'student_name',
    dept_name: 'dept_name',
    total_students: 'total_students',
    total_faculty: 'total_faculty',
    feedback: 'feedback',
    budget: 'budget',
    hod_name: 'hod_name',
  }),
  students: resource('student', 'student_id', {
    student_id: 'student_id',
    name: 'name',
    email: 'email',
    phone: 'phone',
    dob: 'dob',
    dept_id: 'dept_id',
    age: 'age',
    gender: 'gender',
  }),
  faculty: resource('faculty', 'faculty_id', {
    faculty_id: 'faculty_id',
    dept_id: 'dept_id',
    faculty_name: 'faculty_name',
    email: 'email',
    phone: 'phone',
    salary: 'salary',
    joining_date: 'joining_date',
  }),
  courses: resource('COURSE', 'course_id', {
    course_id: 'course_id',
    course_Name: 'course_Name',
    COURSE_CODE: 'COURSE_CODE',
    FEES: 'FEES',
    INSTRUCTOR_NAME: 'INSTRUCTOR_NAME',
    TOTAL_STUDENTS: 'TOTAL_STUDENTS',
  }),
  subjects: resource('subjects', 'subject_id', {
    subject_id: 'subject_id',
    subject_name: 'subject_name',
    student_name: 'student_name',
    faculty_name: 'faculty_name',
    marks: 'marks',
    semester: 'semester',
    student_id: 'student_id',
    lec_time: 'lec_time',
    faculty_id: 'faculty_id',
    course_id: 'course_id',
  }),
  classrooms: resource('CLASSROOM', 'class_id', {
    class_id: 'CLASS_ID',
    student_id: 'student_id',
    class_name: 'CLASS_NAME',
    room_number: 'ROOM_NUMBER',
    building_name: 'BUILDING_NAME',
    capacity: 'CAPACITY',
    floor_number: 'FLOOR_NUMBER',
    course_name: 'COURSE_NAME',
  }),
  enrollments: resource('enrollment', 'enrollment_id', {
    enrollment_id: 'enrollment_id',
    student_name: 'student_name',
    applying_date: 'applying_date',
    course_id: 'course_id',
    semester: 'semester',
    student_id: 'student_id',
    fees_paid: 'fees_paid',
  }, ['fees_paid']),
  fees: resource('fees', 'fees_id', {
    fees_id: 'fees_id',
    student_name: 'student_name',
    student_id: 'student_id',
    amount: 'amount',
    fees_paid: 'fees_paid',
    course_name: 'course_name',
    payment_date: 'payment_date',
    payment_method: 'payment_method',
  }, ['fees_paid']),
  examinations: resource('Examination', 'exam_id', {
    exam_id: 'exam_id',
    student_id: 'student_id',
    exam_name: 'exam_name',
    subject_id: 'subject_id',
    exam_date: 'exam_date',
    total_marks: 'total_marks',
    passing_marks: 'passing_marks',
    exam_type: 'exam_type',
  }),
  results: resource('Result', 'result_id', {
    result_id: 'result_id',
    student_id: 'student_id',
    exam_id: 'exam_id',
    student_Fname: 'student_Fname',
    student_Lname: 'student_Lname',
    Student_department: 'Student_department',
    Semester: 'Semester',
    Subject_name: 'Subject_name',
    marks_obtained: 'marks_obtained',
    max_marks: 'max_marks',
    Grade: 'Grade',
  }),
  library: resource('Library', 'issue_id', {
    issue_id: 'issue_id',
    student_id: 'student_id',
    book_title: 'book_title',
    isbn: 'isbn',
    issue_date: 'issue_date',
    due_date: 'due_date',
    return_status: 'return_status',
    fine: 'fine',
  }),
  attendance: resource('Attendance', 'attendance_id', {
    attendance_id: 'attendance_id',
    student_id: 'student_id',
    subject_id: 'subject_id',
    attendance_date: 'attendance_date',
    status: 'status',
    total_lectures: 'total_lectures',
    remarks: 'remarks',
  }),
  assignments: resource('Assignment', 'assignment_id', {
    assignment_id: 'assignment_id',
    subject_id: 'subject_id',
    faculty_id: 'faculty_id',
    assignment_name: 'assignment_name',
    description: 'description',
    assigned_date: 'assigned_date',
    submission_date: 'submission_date',
    total_marks: 'total_marks',
    status: 'status',
  }),
  hostels: resource('Hostel', 'hostel_id', {
    hostel_id: 'hostel_id',
    student_id: 'student_id',
    hostel_name: 'hostel_name',
    room_number: 'room_number',
    room_type: 'room_type',
    monthly_fees: 'monthly_fees',
    joining_date: 'joining_date',
    hostel_status: 'hostel_status',
  }),
}

export function toApiRecord(definition, row) {
  const record = {}
  for (const [field, column] of Object.entries(definition.columns)) {
    const value = row[field]
    record[field] = definition.booleanColumns.includes(field) && value !== null
      ? (value === true || value === 1 || value === '1' ? 'Yes' : 'No')
      : value
  }
  return record
}
