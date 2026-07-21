// src/services/authService.js

// Temporary implementation
// Replace only this file when backend is ready.
import { users } from "@/mocks/users";

export async function login(credentials) {
  // simulate API delay
  await new Promise(resolve => setTimeout(resolve, 500));

  const user = users.find(
    u =>
      u.email === credentials.email &&
      u.password === credentials.password
  );

  if (!user) {
    throw new Error("Invalid email or password");
  }

  return {
    accessToken: "mock-access-token",
    role: user.role,
    user: {
      name: user.name,
      email: user.email,
    },
  };
}

//************** when backend is ready then implement this */

// export async function login(credentials) {

//     const response = await fetch(
//         "http://localhost:8080/api/auth/login",
//         {
//             method: "POST",
//             headers:{
//                 "Content-Type":"application/json"
//             },
//             body:JSON.stringify(credentials)
//         }
//     );

//     if(!response.ok){
//         throw new Error("Invalid credentials");
//     }

//     return response.json();
// }