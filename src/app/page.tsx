// "use client"
// import axios from "axios"
// import { useEffect, useState } from "react";
// export default function Home() {
//   const [message,setMessage] = useState("")
//   const [cid,setcid] = useState("")
//   useEffect(()=>{
//     (async ()=>{
//       const companyId = localStorage.getItem("companyId")
//       if(companyId){
//         const { data } =await axios.post('/api/company',{
//           data:{
//             companyId:companyId
//           }
//         })
//         setMessage(data.message)
//       }
//       else{
//         const { data } =await axios.get('/api/company')
//         const companyId = data.companyId
//         localStorage.setItem("companyId",companyId)
//         setcid(companyId)
//       }
//     })()
//   },[])
//   return (
//     <div className="text-white">
//       {message}
//       <div className="text-white">{cid}</div>
//     </div>
//   );
// }

import DashboardPage from "./dashboard/page";
export default function App(){
  return(
    <DashboardPage/>
  )
}
