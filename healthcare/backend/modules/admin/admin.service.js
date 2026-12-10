// import bcrypt from "bcrypt";
// import jwt from "jsonwebtoken";
// import userRepository from "./admin.repository.js";

// class AuthService {
  
//   async register(data) {
//     // Check if email already exists
//     if (data.email) {
//       const emailExists = await userRepository.findByEmail(data.email.trim().toLowerCase());
//       if (emailExists) {
//         throw new Error("Email already exists");
//       }
//     }

//     // Check if mobile number already exists
//     if (!data.mobile_number) {
//       throw new Error("Mobile number is required");
//     }
//     const mobileExists = await userRepository.findByMobile(data.mobile_number.trim());
//     if (mobileExists) {
//       throw new Error("Mobile number already exists");
//     }

//     const password_hash = await bcrypt.hash(data.password, 10);

//     const user = await userRepository.create({
//       name: data.name,
//       email: data.email ? data.email.trim().toLowerCase() : null,
//       mobile_number: data.mobile_number.trim(),
//       password_hash,
//       role: data.role || "user",
//     });

//     return user;
//   }

//   async login(identifier, password) {
//     if (!identifier || !password) {
//       throw new Error("Email/Mobile number and password are required");
//     }

//     const cleanIdentifier = identifier.trim().toLowerCase();

//     // Check by email OR mobile number
//     const user = await userRepository.findByEmailOrMobile(cleanIdentifier);

//     if (!user) {
//       throw new Error("Invalid email/mobile number or password");
//     }

//     const match = await bcrypt.compare(password, user.password_hash);

//     if (!match) {
//       throw new Error("Invalid email/mobile number or password");
//     }

//     const token = jwt.sign(
//       {
//         user_id: user.user_id,
//         role: user.role,
//       },
//       process.env.JWT_SECRET,
//       {
//         expiresIn: "6d",
//       }
//     );

//     return {
//       token,
//       user,
//     };
//   }

  
//   async logout(userId) {
//     return {
//       success: true,
//       message: "Logout successful",
//     };
//   }
// }

// export default new AuthService();




import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import userRepository from "./admin.repository.js";

class AuthService {
  async register(data) {
    if (data.email) {
      const emailExists = await userRepository.findByEmail(data.email.trim().toLowerCase());
      if (emailExists) {
        throw new Error("Email already exists");
      }
    }

    if (!data.mobile_number) {
      throw new Error("Mobile number is required");
    }
    const mobileExists = await userRepository.findByMobile(data.mobile_number.trim());
    if (mobileExists) {
      throw new Error("Mobile number already exists");
    }

    const password_hash = await bcrypt.hash(data.password, 10);

    const user = await userRepository.create({
      name: data.name,
      email: data.email ? data.email.trim().toLowerCase() : null,
      mobile_number: data.mobile_number.trim(),
      password_hash,
      role: data.role || "user",
      entity_id: data.entity_id || null,
    });

    return user;
  }

  async login(identifier, password) {
    if (!identifier || !password) {
      throw new Error("Email/Mobile number and password are required");
    }

    const cleanIdentifier = identifier.trim().toLowerCase();
    const user = await userRepository.findByEmailOrMobile(cleanIdentifier);

    if (!user) {
      throw new Error("Invalid email/mobile number or password");
    }

    if (user.status === false) {
      throw new Error("Your account is inactive. Please contact Admin.");
    }

    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) {
      throw new Error("Invalid email/mobile number or password");
    }

    const token = jwt.sign(
      {
        user_id: user.user_id,
        name: user.name,
        role: user.role,
        entity_id: user.entity_id || null,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "6d",
      }
    );

    return {
      token,
      user,
    };
  }

  async logout(userId) {
    return {
      success: true,
      message: "Logout successful",
    };
  }
}

export default new AuthService();