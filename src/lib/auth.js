import { supabase } from './supabase'



// export async function signUp(email, password, role ="", fullname="") {
//     const {data, error} = await supabase.auth.signUp({
//         email,
//         password,        
//     })    

//     if(error) throw error
    
//     if(data?.user){

//         // if(!data?.session){
//         //     console.log("No active session yet - profile will be created on first sign in")
//         //     return data;
//         //     }

//         // creating profile
        
//         const userId = data?.user?.id        
//         const userEmail = data?.user?.email || 'unknown'       
//         const displayName = fullname || userEmail.split('@')[0] 

//         console.log(userId)
        
//         const {data: profileData, error: profileError} = await supabase
//             .from('users')
//             .insert({
//                 id: userId,
//                 fullname: displayName,                
//                 role,
//                 avatar_url: null
//             })
//             .select('*')
//             .maybeSingle()

//             if(profileError) {
//                 console.log("Error while creating profile:", profileError)
//                 throw profileError
//             }

//         console.log("profile created successfully")        
//         return profileData;
//     }

//     return data;

// }



// Sign In


export async function signIn(email, password,) {
    const {data, error} = await supabase.auth.signInWithPassword({
        email,
        password
    })

    if(error) throw error

    const user = data?.user;

    if(data?.session && user){
        try {

            await getUserProfile(user?.id)
            
        } catch (error) {
            console.error("Error creating/fetching profile:", error.message);
        }
    }

    return data;

}


// create profile
export const getUserProfile = async(userId) => {

    const {data, error} = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)        
        .single()

        if(data) return data
        console.log(data)

        if(error) throw error

    // if(!data || error.code === "PGRST116"){
    //     console.log('No profile found, attempting to create one for user:', userId)


    //      // creating profile
    //     const {data: userData} = await supabase.auth.getUser()
               
    //     const email = userData?.user?.email        
    //     const displayName = email.split('@').pop() || `user_${Date.now()}` 
        
    //     const {data: profileData, error} = await supabase
    //         .from('users')
    //         .insert({
    //             id: userId,
    //             username: displayName,                
    //             role,
    //             avatar_url: null
    //         })
    //         .select()
    //         .maybeSingle()

    //         if(error) {
    //             console.log("Error while creating profile:", error)
    //             throw error
    //         }

    //     console.log("profile created successfully")        
    //     return profileData;        

    // }

    return data;
    
}


// Logout
export const signOut = async() => {
    await supabase.auth.signOut()
}




// track user activity either sign In or Out and user data
export function onAuthChange(callback){
    const {data} = supabase.auth.onAuthStateChange((event, session)=> {
        callback(session?.user || null, event)
        
    })

    return () => data.subscription.unsubscribe()
}