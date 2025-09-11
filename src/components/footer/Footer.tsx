import Link from "next/link";
import { MessageCircle } from "../../lib/lucid-icons";
const Footer = () => {
    return(
        <footer className="bg-gray-900 text-white py-12 px-6 md:px-8 mt-auto border-t border-white/10">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
              {/* Column 1: Logo and Description */}
              <div className="col-span-1">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                    <MessageCircle className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-xl font-bold text-white">TagTalk</span>
                </div>
                <p className="text-gray-400 text-sm mb-4">
                  The most secure and private way to chat with strangers anonymously.
                </p>
              </div>
              
              {/* Column 2: Product */}
              <div className="col-span-1">
                <h3 className="font-semibold mb-4">Product</h3>
                <ul className="space-y-2">
                  <li><Link href="/features" className="text-gray-400 hover:text-white transition-colors text-sm">Features</Link></li>
                  <li><Link href="/security" className="text-gray-400 hover:text-white transition-colors text-sm">Security</Link></li>
                  <li><Link href="/privacy" className="text-gray-400 hover:text-white transition-colors text-sm">Privacy</Link></li>
                </ul>
              </div>
              
              {/* Column 3: Support */}
              <div className="col-span-1">
                <h3 className="font-semibold mb-4">Support</h3>
                <ul className="space-y-2">
                  <li><Link href="/support" className="text-gray-400 hover:text-white transition-colors text-sm">Help Center</Link></li>
                  <li><Link href="/contact" className="text-gray-400 hover:text-white transition-colors text-sm">Contact Us</Link></li>
                  <li><Link href="/report" className="text-gray-400 hover:text-white transition-colors text-sm">Report Issue</Link></li>
                </ul>
              </div>
              
              {/* Column 4: Legal */}
              <div className="col-span-1">
                <h3 className="font-semibold mb-4">Legal</h3>
                <ul className="space-y-2">
                  <li><a href="#" className="text-gray-400 hover:text-white transition-colors text-sm">Terms of Service</a></li>
                  <li><a href="#" className="text-gray-400 hover:text-white transition-colors text-sm">Privacy Policy</a></li>
                  <li><a href="#" className="text-gray-400 hover:text-white transition-colors text-sm">Cookie Policy</a></li>
                </ul>
              </div>
            </div>
            
            <div className="border-t border-gray-800 pt-6 text-center">
              <p className="text-gray-500 text-sm">© 2025 TagTalk. All rights reserved. Built with privacy in mind.</p>
            </div>
          </div>
        </footer>
    )
}

export default Footer
