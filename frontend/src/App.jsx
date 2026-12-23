import Login from './pages/login/Login'; 
import StudentHomepage from './pages/studentHomepage/StudentHomepage';
import StudentRegister from './pages/signup/StudentRegister';
import SupervisorHomepage from './pages/supervisorHomepage/SupervisorHomepage';
import SupervisorRegister from './pages/signup/SupervisorRegister';
import CoordinatorHomepage from './pages/coordinatorHomepage/CoordinatorHomepage';
import Roles from './pages/roles/Roles';
import Application from './pages/forms/CoopApplication';
import UserList from './pages/userList/UserList';
import ThankYouPage from './pages/thankYouPage/ThankYouPage';
import ApplicantStatusPage from './pages/applicantStatusPage/ApplicantStatusPage'; 
import CoopReflection from './pages/forms/CoopReflection';   
import StudentProgress from './pages/forms/StudentProgress';
import DetailedUserInfo from './pages/detailedUserInfo/DetailedUserInfo';
import { BrowserRouter, Route, Routes, useNavigate } from 'react-router-dom'; 
import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from './context/authContext';
import ProtectedRoute from './components/ProtectedRoute';
import api, {setAccessToken, getAccessToken} from './services/api';
import LandingPage from './pages/landingPage/LandingPage';

function App() {
  const navigate = useNavigate();
  const API_URL = import.meta.env.VITE_API_URL; 
  const [loading, setLoading] = useState(true);
  const { setUserData } = useAuth();
  const [applicants, setApplicants] = useState([]);
  const [students, setStudents] = useState([]);
  const [supervisors, setSupervisors] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const { userData } = useAuth();
  const [allUsers, setAllUsers] = useState([]);


  useEffect(() => {
    /*try to restore the previous authentication state*/
    const initAuth = async () => {
      try {
        const response = await axios.post(`${API_URL}/auth/refresh-token`, {}, { withCredentials: true });
        setAccessToken(response.data.accessToken);
        setUserData(response.data.user);

        if (response.status == 200 || response) { 
          // only leave pages meant for logged-out users, otherwise stay on the current page
          const publicPages = ["/", "/login", "/roles", "/student/register", "/supervisor/register"];
          if (publicPages.includes(window.location.pathname)) {
              navigate(`/${response.data.user.role}`);
          }
        }
      } catch (error) {
        console.error("No valid refresh token found: ", error);
      } finally{
        setLoading(false);
      }
    }; 
    initAuth();
  }, []);

    const getAllApplicants = async (search = "", params = "", order="asc") => {
      try {
        const response = await api.get(`${API_URL}/user/list?role=student&isApplicant=true&searchStr=${encodeURIComponent(search)}&sortBy=${params}&order=${order}` 
        );
        setApplicants(response.data);
      } catch (error) {
        console.error('Failed to get users:', error);
      } finally{
        setLoading(false);
      }
    }; 

    const getAllStudents = async (search = "", params = "", order="asc") => {
      try {
        const response = await api.get(`${API_URL}/user/list?role=student&isApplicant=false&searchStr=${encodeURIComponent(search)}&sortBy=${params}&order=${order}`);
        setStudents(response.data)
      } catch (error) {
        console.error('Failed to get users:', error);
      } finally{
        setLoading(false);
      }
    }; 

    const getAllSupervisors = async (search = "", params = "", order="asc") => {
      try {
        const response = await api.get(`${API_URL}/user/list?role=supervisor&searchStr=${encodeURIComponent(search)}&sortBy=${params}&order=${order}`);
        setSupervisors(response.data);
      } catch (error) {
        console.error('Failed to get users:', error);
      } finally{
        setLoading(false);
      }
    }; 

  //update user info
  const updateUserInfo = async (role, userId, updatedFields) => {

    console.log("--- 🚀 STARTING UPDATE ---");
    console.log("Target Role:", role);
    console.log("Target ID:", userId);
    console.log("Request Body (Data):", updatedFields);
    try{
      const url = `${API_URL}/user/${role}/${userId}`;
      console.log(role);
      console.log(userId)
      console.log("Final URL:", url);
      const response = await api.patch(`${API_URL}/user/${role}/${userId}`, updatedFields);
      console.log("Update Successful:", response.data);

      if (role === 'applicant') getAllApplicants();
      if (role === 'student' || role === 'coop-student') getAllStudents();
      if (role === 'supervisor') getAllSupervisors();
      console.log("✅ SERVER SUCCESS:", response.data);
        console.log("--- 🏁 UPDATE FINISHED ---");

      return response.data;
    } catch (error){
      console.error("Error updating user:", error);
    }
  }

  //constant refresh
  useEffect(() => {
    if (userData?.role === "coordinator") {
      getAllApplicants();
      getAllStudents();
      getAllSupervisors();
    }
  }, [userData]);

  if (loading) { 
    return <div>Loading...</div>;
  }

  return (
      <Routes>

          {/*landing page*/}
          <Route path='/' element={<LandingPage />}></Route>
      
          {/*login*/}
          <Route path='/login' element={<Login />}/>

          {/*register pages*/}
          <Route path='/student/register' element={<StudentRegister />}/>
          <Route path='/supervisor/register' element={<SupervisorRegister />}/>
          <Route path='/roles' element={<Roles />}/>


        {/* Protected route, only visible if userData */}
        <Route element={<ProtectedRoute/>}>
            {/*homepages*/}
            <Route path='/student' element={<StudentHomepage />}/>
            <Route path='/coordinator' element={<CoordinatorHomepage />}/>
            <Route path='/supervisor' element={<SupervisorHomepage />}/>

            {/*application page*/}
            <Route path='/student/apply' element={<Application/>}/>

            {/*coop reflection page*/}
            <Route path='/student/reflection' element={<CoopReflection/>}/>

            {/*student progress page*/}
            <Route path='/supervisor/student-progress' element={<StudentProgress/>}/>
            
            {/*coordinator list*/}
            <Route path='/coordinator/applicant-list' element={<UserList starterData={applicants} applicantData={applicants} studentData={students} supervisorData={supervisors} listType={"applicant"} fetchApplicants={getAllApplicants} fetchStudents={getAllStudents} fetchSupervisors={getAllSupervisors}/>}></Route>
            <Route path='/coordinator/student-list' element={<UserList starterData={students} applicantData={applicants} studentData={students} supervisorData={supervisors} listType={"coop-student"} fetchApplicants={getAllApplicants} fetchStudents={getAllStudents} fetchSupervisors={getAllSupervisors}/>}></Route>
            <Route path='/coordinator/supervisor-list' element={<UserList starterData={supervisors} applicantData={applicants} studentData={students} supervisorData={supervisors} listType={"supervisor"} fetchApplicants={getAllApplicants} fetchStudents={getAllStudents} fetchSupervisors={getAllSupervisors}/>}></Route>

            {/*detailed user info*/}
            <Route path='/coordinator/detailed-user-info/applicant/:id' element={<DetailedUserInfo userData = {applicants} listType = "applicant" updateUserInfo={updateUserInfo}></DetailedUserInfo>}></Route>
            <Route path='/coordinator/detailed-user-info/coop-student/:id' element={<DetailedUserInfo userData = {students} listType = "coop-student" updateUserInfo={updateUserInfo}></DetailedUserInfo>}></Route>
            <Route path='/coordinator/detailed-user-info/supervisor/:id' element={<DetailedUserInfo userData = {supervisors} listType = "supervisor" updateUserInfo={updateUserInfo}></DetailedUserInfo>}></Route>

            {/*thank-you pages*/}
            <Route path='/supervisor/thank-you-page' element={<ThankYouPage mainText={"Thank you for \n your submission!"} secondaryText={"An email has been sent to your inbox with details of your submission"} type="supervisor"></ThankYouPage>}></Route>
            <Route path='applicant/thank-you-page' element={<ThankYouPage mainText={"Thank you for \n applying!"} secondaryText={"An email has been sent to your inbox with details of your application"} type="applicant"></ThankYouPage>}></Route>

            {/*applicant status page */}
            <Route path= 'applicant/application-status/under-review' element={<ApplicantStatusPage status={"underReview"}></ApplicantStatusPage>}></Route>
            <Route path= 'applicant/application-status/accepted' element={<ApplicantStatusPage status={"accepted"}></ApplicantStatusPage>}></Route>
            <Route path= 'applicant/application-status/rejected' element={<ApplicantStatusPage status={"rejected"}></ApplicantStatusPage>}></Route>

            {/*application page*/}
            <Route path='/student/apply' element={<Application/>}/>
        </Route>

      </Routes>
  );
}

export default App;
