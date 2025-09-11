
import { MessageCircle } from '../../lib/lucid-icons';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useChat } from '@/context/context';


const Navbar = () =>{

    const pathname = usePathname();
    const {isConnected} = useChat();


    const navLink = [{name: "Home", href: "/"}, {name: "Features", href: "/features"}, {name: "Blog", href: "/blog"},{name:"Support", href: "/support"}];
    
    return(
        <div className="max-w-7xl mx-auto flex items-center justify-between pt-4">
            <div
              className="flex items-center gap-3 cursor-pointer hover:opacity-90 transition-opacity"
            >
              <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center shadow-lg">
                <MessageCircle className="w-6 h-6 text-white" />
              </div>
              <span className="text-2xl font-bold text-white">TagTalk</span>
              <span className="text-xs bg-purple-500/20 text-purple-300 px-2 py-1 rounded-full border border-purple-500/30">.org</span>
            </div>
            <div className="flex items-center gap-5">
                {navLink.map((link, index) => (
                    <Link key={index} href={link.href} className={pathname === link.href ? "text-white hover:text-pink-500 transition-colors" : "text-white hover:text-pink-500 transition-colors"}>
                        {link.name}
                    </Link>
                ))}
            </div>
            <div className="flex items-center gap-3">
              <div
                className={`px-4 py-2 rounded-lg font-medium transition-all ${
                  isConnected
                    ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:from-purple-600 hover:to-pink-600'
                    : 'bg-gray-600 cursor-not-allowed text-gray-300'
                }`}
              >
                {isConnected ? 'Start Chat' : 'Connecting...'}
              </div>
            </div>
          </div>
    )
}
export default Navbar