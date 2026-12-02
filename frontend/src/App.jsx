
import { useEffect } from "react";
import { useDispatch } from "react-redux";
import Home from './pages/Home'
import getCurrentUser from "./features/getCurrentUser";
import { setUserdata } from "./redux/userSlice";

function App() {
  const dispatch = useDispatch()
  useEffect(()=>{
const getUser=async()=>{
  const data = await getCurrentUser()
  dispatch(setUserdata(data))
}
getUser()
  },[dispatch])
  return (

<>
<Home></Home>
</>






  )
}

export default App
