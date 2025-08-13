import { useState, useEffect } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth, db } from '../firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';

export function useUserRole() {
  const [user] = useAuthState(auth);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRole = async () => {
      if (user) {
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (userDoc.exists()) {
          setRole(userDoc.data().role);
        } else {
          let roleValue = user.isAnonymous ? 'guest' : 'user';
          await setDoc(doc(db, 'users', user.uid), {
            role: roleValue,
            createdAt: new Date(),
            ...(user.isAnonymous ? {} : { email: user.email })
          });
          setRole(roleValue);
        }
      }
      setLoading(false);
    };
    fetchRole();
  }, [user]);



  return { user, role, loading };
}