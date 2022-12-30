using System.Collections.Generic;
using System.Diagnostics;
using System.IO;

namespace AppInstaller
{

    partial class Program
    {
        static async Task Main(string[] args)
        {
            if (args.Length == 0)
            {
                // No arguments were passed, so do nothing
                return;
            }
            else if (args[0].StartsWith("install"))
            {
                // Get the installid from the argument
                string installid = args[0].Substring(8);
                // Convert the installid to an int
                int installID = int.Parse(installid);
                // Install the program
                await Installer.InstallProgram(installID);
            }
            else if (args[0].StartsWith("uninstall"))
            {
                //TODO: Uninstall the program
            }
            else if (args[0].StartsWith("update"))
            {
                //TODO: Update the program
            }
            else if (args[0].StartsWith("check"))
            {
                //TODO: Check which programs are installed
            }
            else if (args[0].StartsWith("api"))
            {
                Console.WriteLine(RequestHandler.SendRequestAsync("apps").Result);
            }
        }
    }
}
