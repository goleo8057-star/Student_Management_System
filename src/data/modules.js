export const modules = {
  Dashboard: { label: 'Dashboard', icon: 'LayoutDashboard' },
  Students: {
    label: 'Students', icon: 'GraduationCap', endpoint: '/students',
    fields: [
      ['student_id','Student ID','number'],['name','Full name','text'],['email','Email','email'],
      ['phone','Phone','tel'],['dob','Date of birth','date'],['dept_id','Department ID','number'],
      ['age','Age','number'],['gender','Gender','select',['Male','Female','Other']]
    ],
    rows: [
      {student_id:1001,name:'Aarav Shah',email:'aarav.shah@campus.edu',phone:'9876543210',dob:'2005-04-12',dept_id:1,age:21,gender:'Male'},
      {student_id:1002,name:'Riya Patil',email:'riya.patil@campus.edu',phone:'9876543211',dob:'2004-09-21',dept_id:2,age:22,gender:'Female'},
      {student_id:1003,name:'Kabir Khan',email:'kabir.khan@campus.edu',phone:'9876543212',dob:'2005-01-15',dept_id:1,age:21,gender:'Male'}
    ]
  },
  Departments: {label:'Departments',icon:'Building2',endpoint:'/departments',fields:[
    ['dept_id','Department ID','number'],['student_name','Student name (schema field)','text'],['dept_name','Department name','text'],
    ['total_students','Total students','number'],['total_faculty','Total faculty','number'],['feedback','Feedback','number'],
    ['budget','Budget','number'],['hod_name','HOD name','text']
  ],rows:[{dept_id:1,student_name:'Aarav Shah',dept_name:'Computer Engineering',total_students:420,total_faculty:28,feedback:4.5,budget:1200000,hod_name:'Dr. Mehta'},{dept_id:2,student_name:'Riya Patil',dept_name:'Information Technology',total_students:310,total_faculty:22,feedback:4.3,budget:950000,hod_name:'Dr. Shah'}]},
  Faculty: {label:'Faculty',icon:'Users',endpoint:'/faculty',fields:[
    ['faculty_id','Faculty ID','number'],['dept_id','Department ID','number'],['faculty_name','Faculty name','text'],
    ['email','Email','email'],['phone','Phone','tel'],['salary','Salary','number'],['joining_date','Joining date','date']
  ],rows:[{faculty_id:201,dept_id:1,faculty_name:'Dr. Mehta',email:'mehta@campus.edu',phone:'9876500011',salary:85000,joining_date:'2020-06-10'},{faculty_id:202,dept_id:2,faculty_name:'Prof. Shah',email:'shah@campus.edu',phone:'9876500012',salary:72000,joining_date:'2021-07-15'}]},
  Courses: {label:'Courses',icon:'BookOpen',endpoint:'/courses',fields:[
    ['course_id','Course ID','number'],['course_Name','Course name','text'],['COURSE_CODE','Course code','text'],
    ['FEES','Fees','number'],['INSTRUCTOR_NAME','Instructor name','text'],['TOTAL_STUDENTS','Total students','number']
  ],rows:[{course_id:301,course_Name:'Computer Engineering',COURSE_CODE:'CE101',FEES:85000,INSTRUCTOR_NAME:'Dr. Mehta',TOTAL_STUDENTS:420},{course_id:302,course_Name:'Information Technology',COURSE_CODE:'IT101',FEES:82000,INSTRUCTOR_NAME:'Prof. Shah',TOTAL_STUDENTS:310}]},
  Subjects: {label:'Subjects',icon:'LibraryBig',endpoint:'/subjects',fields:[
    ['subject_id','Subject ID','number'],['subject_name','Subject name','text'],['student_name','Student name','text'],
    ['faculty_name','Faculty name','text'],['marks','Marks','number'],['semester','Semester','number'],
    ['student_id','Student ID','number'],['lec_time','Lecture time','number'],['faculty_id','Faculty ID','number'],['course_id','Course ID','number']
  ],rows:[{subject_id:401,subject_name:'Database Management',student_name:'Aarav Shah',faculty_name:'Dr. Mehta',marks:86,semester:5,student_id:1001,lec_time:1,faculty_id:201,course_id:301}]},
  Classrooms: {label:'Classrooms',icon:'School',endpoint:'/classrooms',fields:[
    ['class_id','Class ID','number'],['student_id','Student ID','number'],['class_name','Class name','text'],
    ['room_number','Room number','number'],['building_name','Building name','text'],['capacity','Capacity','number'],
    ['floor_number','Floor number','number'],['course_name','Course name','text']
  ],rows:[{class_id:501,student_id:1001,class_name:'CE-A',room_number:204,building_name:'Main Block',capacity:60,floor_number:2,course_name:'Computer Engineering'}]},
  Enrollments: {label:'Enrollments',icon:'ClipboardList',endpoint:'/enrollments',fields:[
    ['enrollment_id','Enrollment ID','number'],['student_name','Student name','text'],['applying_date','Applying date','date'],
    ['course_id','Course ID','number'],['semester','Semester','number'],['student_id','Student ID','number'],['fees_paid','Fees paid','select',['Yes','No']]
  ],rows:[{enrollment_id:601,student_name:'Aarav Shah',applying_date:'2026-06-12',course_id:301,semester:5,student_id:1001,fees_paid:'Yes'}]},
  Fees: {label:'Fees',icon:'IndianRupee',endpoint:'/fees',fields:[
    ['fees_id','Fees ID','number'],['student_name','Student name','text'],['student_id','Student ID','number'],
    ['amount','Amount','number'],['fees_paid','Fees paid','select',['Yes','No']],['course_name','Course name','text'],
    ['payment_date','Payment date','date'],['payment_method','Payment method','select',['upi','debit card','cash','net banking']]
  ],rows:[{fees_id:701,student_name:'Aarav Shah',student_id:1001,amount:85000,fees_paid:'Yes',course_name:'Computer Engineering',payment_date:'2026-07-01',payment_method:'upi'}]},
  Examinations: {label:'Examinations',icon:'FilePenLine',endpoint:'/examinations',fields:[
    ['exam_id','Exam ID','number'],['student_id','Student ID','number'],['exam_name','Exam name','text'],
    ['subject_id','Subject ID','number'],['exam_date','Exam date','date'],['total_marks','Total marks','number'],
    ['passing_marks','Passing marks','number'],['exam_type','Exam type','text']
  ],rows:[{exam_id:801,student_id:1001,exam_name:'DBMS Internal Test',subject_id:401,exam_date:'2026-11-20',total_marks:50,passing_marks:20,exam_type:'Internal'}]},
  Results: {label:'Results',icon:'ChartNoAxesColumn',endpoint:'/results',fields:[
    ['result_id','Result ID','number'],['student_id','Student ID','number'],['exam_id','Exam ID','number'],
    ['student_Fname','First name','text'],['student_Lname','Last name','text'],['Student_department','Department','text'],
    ['Semester','Semester','text'],['Subject_name','Subject','text'],['marks_obtained','Marks obtained','number'],
    ['max_marks','Maximum marks','number'],['Grade','Grade','text']
  ],rows:[{result_id:901,student_id:1001,exam_id:801,student_Fname:'Aarav',student_Lname:'Shah',Student_department:'Computer Engineering',Semester:'5',Subject_name:'Database Management',marks_obtained:43,max_marks:50,Grade:'A'}]},
  Library: {label:'Library',icon:'BookMarked',endpoint:'/library',fields:[
    ['issue_id','Issue ID','number'],['student_id','Student ID','number'],['book_title','Book title','text'],
    ['isbn','ISBN','text'],['issue_date','Issue date','date'],['due_date','Due date','date'],
    ['return_status','Return status','text'],['fine','Fine','text']
  ],rows:[{issue_id:1001,student_id:1001,book_title:'Database System Concepts',isbn:'9780073523323',issue_date:'2026-11-01',due_date:'2026-11-15',return_status:'Issued',fine:'0'}]},
  Attendance: {label:'Attendance',icon:'CalendarCheck',endpoint:'/attendance',fields:[
    ['attendance_id','Attendance ID','number'],['student_id','Student ID','number'],['subject_id','Subject ID','number'],
    ['attendance_date','Attendance date','date'],['status','Status','select',['Present','Absent','Late']],
    ['total_lectures','Total lectures','number'],['remarks','Remarks','text']
  ],rows:[{attendance_id:1101,student_id:1001,subject_id:401,attendance_date:'2026-12-04',status:'Present',total_lectures:32,remarks:'On time'}]},
  Assignments: {label:'Assignments',icon:'ClipboardCheck',endpoint:'/assignments',fields:[
    ['assignment_id','Assignment ID','number'],['subject_id','Subject ID','number'],['faculty_id','Faculty ID','number'],
    ['assignment_name','Assignment name','text'],['description','Description','text'],['assigned_date','Assigned date','date'],
    ['submission_date','Submission date','date'],['total_marks','Total marks','number'],['status','Status','select',['Pending','Submitted','Late']]
  ],rows:[{assignment_id:1201,subject_id:401,faculty_id:201,assignment_name:'SQL Practice',description:'Write SQL queries',assigned_date:'2026-12-01',submission_date:'2026-12-10',total_marks:20,status:'Pending'}]},
  Hostel: {label:'Hostel',icon:'House',endpoint:'/hostels',fields:[
    ['hostel_id','Hostel ID','number'],['student_id','Student ID','number'],['hostel_name','Hostel name','text'],
    ['room_number','Room number','number'],['room_type','Room type','select',['Single','Double','Shared']],
    ['monthly_fees','Monthly fees','number'],['joining_date','Joining date','date'],
    ['hostel_status','Hostel status','select',['Active','Inactive']]
  ],rows:[{hostel_id:1301,student_id:1002,hostel_name:'Campus Hostel A',room_number:208,room_type:'Double',monthly_fees:6500,joining_date:'2026-07-01',hostel_status:'Active'}]}
}

export const moduleNames = Object.keys(modules).filter(name => name !== 'Dashboard')
export const navGroups = [
  {title:'OVERVIEW', items:['Dashboard']},
  {title:'ACADEMIC MANAGEMENT', items:['Students','Departments','Faculty','Courses','Subjects','Classrooms']},
  {title:'STUDENT SERVICES', items:['Enrollments','Fees','Attendance','Assignments','Examinations','Results','Library','Hostel']}
]
