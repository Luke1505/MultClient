using System.Diagnostics;
using System.Data;

namespace AppInstaller
{
    partial class Program
    {
        static async Task Main(string[] args)
        {
            string arg = args[0].Substring(7);

            //Check if the program was started with arguments
            if (arg.Length == 0)
            {
                // No arguments were passed, so do nothing
                Environment.Exit(0);
            }
            else if (arg.StartsWith("install"))
            {
                // Get the installid from the argument
                string installid = arg.Substring(8);
                // Convert the installid to an int
                string installID = installid;
                // Install the program
                Task program = Installer.InstallProgram(installID);
                // Wait for the program to finish installing
                new Message("installing", installID).Send();
                await program;
                if (program.IsCompleted)
                {
                    //Get the name of the program
                    Dictionary<string, (string Name, string Type, string Link)> data = RequestHandler
                        .SendRequestAsync("apps/id" , installID)
                        .Result;
                    //Get the name of the program
                    string name = data[installID].Name;
                    //Show a Message
                    new Message("installed", name).Send();
                    //Close this program when the installation is done
                    Environment.Exit(0);
                }
            }
            else if (arg.StartsWith("uninstall"))
            {
                //TODO: Uninstall the program
            }
            else if (arg.StartsWith("update"))
            {
                //TODO: Update the program
            }
            else if (arg.StartsWith("check"))
            {
                var msg = new Message(null,null);
                msg.Send();
            }
            else if (arg.StartsWith("api"))
            {
                Console.WriteLine(RequestHandler.SendRequestAsync("apps").Result);
            }
            else if (arg.StartsWith("multiinstall"))
            {
                // Get the installid from the argument
                string installids = args[0].Substring(13);
                // Convert ids to a list
                List<string> installIDs = installids.Split(',').ToList();
                // Install the programs
                foreach (string i in installIDs)
                {
                    await Installer.InstallProgram(i);
                }
                //Close this program when the installation is done
                Environment.Exit(0);
            }else
            {
                var msg = new Message(null, arg);
                msg.Send();
            }
        }
    }
}
