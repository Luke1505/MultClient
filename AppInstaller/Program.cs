using System.Diagnostics;

namespace AppInstaller
{
    partial class Program
    {
        static async Task Main(string[] args)
        {
            //start a new console window
            ProcessStartInfo startInfo = new ProcessStartInfo();
            startInfo.FileName = "cmd.exe";
            startInfo.Arguments = "/c start cmd.exe";
            startInfo.UseShellExecute = false;
            Process.Start(startInfo);
            

            //Check if the program was started with arguments
            if (args.Length == 0)
            {
                // No arguments were passed, so do nothing
                Environment.Exit(0);
            }
            else if (args[0].StartsWith("install"))
            {
                // Get the installid from the argument
                string installid = args[0].Substring(8);
                // Convert the installid to an int
                int installID = int.Parse(installid);
                // Install the program
                Task program = Installer.InstallProgram(installID);
                // Wait for the program to finish installing
                await program;
                if (program.IsCompleted)
                {
                    //Get the name of the program
                    Dictionary<int, (string Name, string Type, string Link)> data = RequestHandler
                        .SendRequestAsync("apps/id" + installID)
                        .Result;
                    //Get the name of the program
                    string name = data[installID].Name;
                    //Show a Message
                    new Message("installed", name);
                    //Close this program when the installation is done
                    Environment.Exit(0);
                }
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
                var msg = new Message(null,null);
                msg.Send();
            }
            else if (args[0].StartsWith("api"))
            {
                Console.WriteLine(RequestHandler.SendRequestAsync("apps").Result);
            }
            else if (args[0].StartsWith("multiinstall"))
            {
                // Get the installid from the argument
                string installids = args[0].Substring(13);
                // Convert ids to a list
                List<int> installIDs = installids.Split(',').Select(int.Parse).ToList();
                // Install the programs
                foreach (int i in installIDs)
                {
                    await Installer.InstallProgram(i);
                }
                //Close this program when the installation is done
                Environment.Exit(0);
            }
        }
    }
}
