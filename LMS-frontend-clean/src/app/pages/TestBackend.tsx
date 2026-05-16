// // import { useEffect, useState } from "react";
// // import { api } from "../services/api";

// // export function TestBackend() {
// //   const [students, setStudents] = useState<StudentByFaculty[]>([]);
// //   const [error, setError] = useState("");

// //   useEffect(() => {
// //     api
// //       .getStudentsByFaculty("Khoa hoc may tinh")
// //       .then(setStudents)
// //       .catch((err) => setError(err.message));
// //   }, []);

// //   return (
// //     <div className="p-6">
// //       <h1 className="text-2xl font-bold">Test Backend - LMS Group 9</h1>

// //       {error && <p className="mt-4 text-red-600">{error}</p>}

// //       <table className="mt-6 w-full border">
// //         <thead>
// //           <tr className="bg-gray-100">
// //             <th className="border p-2">Mã tài khoản</th>
// //             <th className="border p-2">Họ tên</th>
// //             <th className="border p-2">Email</th>
// //             <th className="border p-2">Khoa</th>
// //             <th className="border p-2">Niên khóa</th>
// //           </tr>
// //         </thead>

// //         <tbody>
// //           {students.map((sv) => (
// //             <tr key={sv.MaSoTaiKhoan}>
// //               <td className="border p-2">{sv.MaSoTaiKhoan}</td>
// //               <td className="border p-2">{sv.HoVaTen}</td>
// //               <td className="border p-2">{sv.Email}</td>
// //               <td className="border p-2">{sv.KhoaChuyenNganh}</td>
// //               <td className="border p-2">{sv.NienKhoa}</td>
// //             </tr>
// //           ))}
// //         </tbody>
// //       </table>
// //     </div>
// //   );
// // }

// import { useEffect, useState } from "react";
// import { api, StudentByFaculty } from "../services/api";

// export function TestBackend() {
//   const [students, setStudents] = useState<StudentByFaculty[]>([]);
//   const [error, setError] = useState("");

//   useEffect(() => {
//     api
//       .getStudentsByFaculty("Khoa hoc may tinh")
//       .then(setStudents)
//       .catch((err) => setError(err.message));
//   }, []);

//   return (
//     <div className="p-6">
//       <h1 className="text-2xl font-bold">Test Backend - LMS Group 9</h1>

//       {error && <p className="mt-4 text-red-600">{error}</p>}
//     </div>
//   );
// }