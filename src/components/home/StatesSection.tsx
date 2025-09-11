import { useEffect, useState } from "react";

const StatesSection = () => {
    const [countries,setCountries] = useState(0);
    const [users,setUsers] = useState(0);

    useEffect(()=>{
        if(countries<50){
            const interval = setInterval(()=>{
                setCountries((prev)=>prev+1);
                if(users<1){
                    setUsers((prev)=>prev+1);
                }
            },50);
            return ()=>clearInterval(interval);
        }
    })
    
    return(
        <section className="relative z-10 px-4 py-12 md:py-20 md:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 backdrop-blur-sm rounded-3xl border border-purple-500/20 p-8 md:p-16 lg:p-20">
              <div className="grid md:grid-cols-4 gap-8 md:gap-12 text-center">
                <div>
                  <div className="text-3xl md:text-5xl lg:text-6xl font-bold text-white mb-2 md:mb-4">{users}M+</div>
                  <div className="text-white/60 text-sm md:text-lg lg:text-xl">Active Users</div>
                </div>
                <div>
                  <div className="text-3xl md:text-5xl lg:text-6xl font-bold text-white mb-2 md:mb-4">{countries}+</div>
                  <div className="text-white/60 text-sm md:text-lg lg:text-xl">Countries</div>
                </div>
                <div>
                  <div className="text-3xl md:text-5xl lg:text-6xl font-bold text-white mb-2 md:mb-4">24/7</div>
                  <div className="text-white/60 text-sm md:text-lg lg:text-xl">Available</div>
                </div>
                <div>
                  <div className="text-3xl md:text-5xl lg:text-6xl font-bold text-white mb-2 md:mb-4">100%</div>
                  <div className="text-white/60 text-sm md:text-lg lg:text-xl">Anonymous</div>
                </div>
              </div>
            </div>
          </div>
        </section>
    )
}   

export default StatesSection