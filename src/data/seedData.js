export const seedData = {
  Students: [
    {student_id:1001,name:'Aarav Shah',email:'aarav.shah@campus.edu',phone:'9876543210',dob:'2005-04-12',dept_id:1,age:21,gender:'Male'},
    {student_id:1002,name:'Riya Patil',email:'riya.patil@campus.edu',phone:'9876543211',dob:'2004-09-21',dept_id:2,age:22,gender:'Female'},
    {student_id:1003,name:'Kabir Khan',email:'kabir.khan@campus.edu',phone:'9876543212',dob:'2005-01-15',dept_id:1,age:21,gender:'Male'}
  ],
  Departments: [
    {dept_id:1,student_name:'Aarav Shah',dept_name:'Computer Engineering',total_students:420,total_faculty:28,feedback:4.5,budget:1200000,hod_name:'Dr. Mehta'},
    {dept_id:2,student_name:'Riya Patil',dept_name:'Information Technology',total_students:310,total_faculty:22,feedback:4.3,budget:950000,hod_name:'Dr. Shah'}
  ],
  Faculty: [
    {faculty_id:201,dept_id:1,faculty_name:'Dr. Mehta',email:'mehta@campus.edu',phone:'9876500011',salary:85000,joining_date:'2020-06-10'},
    {faculty_id:202,dept_id:2,faculty_name:'Prof. Shah',email:'shah@campus.edu',phone:'9876500012',salary:72000,joining_date:'2021-07-15'}
  ],
  Courses: [
    {course_id:301,course_Name:'Computer Engineering',COURSE_CODE:'CE101',FEES:85000,INSTRUCTOR_NAME:'Dr. Mehta',TOTAL_STUDENTS:420},
    {course_id:302,course_Name:'Information Technology',COURSE_CODE:'IT101',FEES:82000,INSTRUCTOR_NAME:'Prof. Shah',TOTAL_STUDENTS:310}
  ],
  Subjects: [
    {subject_id:401,subject_name:'Database Management',student_name:'Aarav Shah',faculty_name:'Dr. Mehta',marks:86,semester:5,student_id:1001,lec_time:1,faculty_id:201,course_id:301}
  ],
  Classrooms: [
    {class_id:501,student_id:1001,class_name:'CE-A',room_number:204,building_name:'Main Block',capacity:60,floor_number:2,course_name:'Computer Engineering'}
  ],
  Enrollments: [
    {enrollment_id:601,student_name:'Aarav Shah',applying_date:'2026-06-12',course_id:301,semester:5,student_id:1001,fees_paid:'Yes'}
  ],
  Fees: [
    {fees_id:701,student_name:'Aarav Shah',student_id:1001,amount:85000,fees_paid:'Yes',course_name:'Computer Engineering',payment_date:'2026-07-01',payment_method:'upi'}
  ],
  Examinations: [
    {exam_id:801,student_id:1001,exam_name:'DBMS Internal Test',subject_id:401,exam_date:'2026-11-20',total_marks:50,passing_marks:20,exam_type:'Internal'}
  ],
  Results: [
    {result_id:901,student_id:1001,exam_id:801,student_Fname:'Aarav',student_Lname:'Shah',Student_department:'Computer Engineering',Semester:'5',Subject_name:'Database Management',marks_obtained:43,max_marks:50,Grade:'A'}
  ],
  Library: [
    {issue_id:1001,student_id:1001,book_title:'Database System Concepts',isbn:'9780073523323',issue_date:'2026-11-01',due_date:'2026-11-15',return_status:'Issued',fine:'0'}
  ],
  Attendance: [
    {attendance_id:1101,student_id:1001,subject_id:401,attendance_date:'2026-12-04',status:'Present',total_lectures:32,remarks:'On time'}
  ],
  Assignments: [
    {assignment_id:1201,subject_id:401,faculty_id:201,assignment_name:'SQL Practice',description:'Write SQL queries',assigned_date:'2026-12-01',submission_date:'2026-12-10',total_marks:20,status:'Pending'}
  ],
  Hostel: [
    {hostel_id:1301,student_id:1002,hostel_name:'Campus Hostel A',room_number:208,room_type:'Double',monthly_fees:6500,joining_date:'2026-07-01',hostel_status:'Active'}
  ]
}
