using System.Collections.Generic;
using System.Diagnostics;
using System.IO;

namespace Installer
{
    class Program
    {
        static async Task Main(string[] args)
        {
            if (args.Length == 0)
            {
                // No arguments were passed, so do nothing
                return;
            }
            //check if the argument startswith install
            else if (args[0].StartsWith("install"))
            {   
                //get the installid from the argument
                string installid = args[0].Substring(8);
                // Install the program
                await InstallProgram(installid);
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
        }

        static async Task InstallProgram(string installID)
        {
            //HERE GOES THE CODE TO GET THE PROGRAMS FROM THE DATABASE

            // Create a dictionary of programs, mapping names to file paths or app IDs and types
            Dictionary<string, (string FilePath, string Type)> programs = new Dictionary<
                string,
                (string, string)
            >
            {
                { "Program 1", ("C:\\path\\to\\program1.msi", "msi") },
                { "Program 2", ("C:\\path\\to\\program2.exe", "exe") },
                { "Program 3", ("C:\\path\\to\\program3.msi", "msi") },
                { "Program 4", ("C:\\path\\to\\program4.exe", "exe") },
                { "Program 5", ("app ID or package family name", "appx") },
                { "Program 6", ("app ID or package family name", "appx") },
                { "Program 7", ("app ID or package family name", "appx") },
                { "Program 8", ("app ID or package family name", "appx") }
            };
            //Check if the filepath and type are gettable
            if (programs.TryGetValue(installID, out (string FilePath, string Type) value))
            {
                // Get the file path or app ID and type of the program
                string filePath = programs[installID].FilePath;
                string type = programs[installID].Type;
                // Check the type of the program
                switch (type)
                {
                    // Install an MSI file
                    case "msi":
                        InstallMSI(filePath);
                        return;

                    // Install an EXE file
                    case "exe":
                        InstallEXE(filePath);
                        return;

                    // Install an app from the Microsoft Store
                    case "appx":
                        InstallAppFromMicrosoftStore(filePath);
                        return;
                }
            }
            else
            {
                Console.WriteLine("Key not found");
                return;
            }
        }

        static void InstallMSI(string filePath)
        {
            // Create a ProcessStartInfo with the "msiexec" command and the necessary arguments to install the MSI silently in the background
            ProcessStartInfo startInfo = new ProcessStartInfo(
                "msiexec",
                $"/i \"{filePath}\" /qn /norestart /passive"
            );

            // Set the UseShellExecute property to false to run the process in a new window
            startInfo.UseShellExecute = false;

            // Start the process and do not wait for it to finish
            Process.Start(startInfo);
        }

        static void InstallEXE(string filePath)
        {
            // Create a ProcessStartInfo with the file path and the necessary arguments to install the EXE silently in the background
            ProcessStartInfo startInfo = new ProcessStartInfo(filePath, "/s /v/qn");

            // Set the UseShellExecute property to false to run the process in a new window
            startInfo.UseShellExecute = false;

            // Start the process and do not wait for it to finish
            Process.Start(startInfo);
        }

        static void InstallAppFromMicrosoftStore(string appId)
        {
            // Create a ProcessStartInfo object to start the winget command
            ProcessStartInfo startInfo = new ProcessStartInfo
            {
                FileName = "winget",
                Arguments = $"install -e --id {appId}",
                CreateNoWindow = true,
                UseShellExecute = false
            };

            // Start the winget command to install the app
            Process process = Process.Start(startInfo);

            // Wait for the process to finish
            process.WaitForExit();
        }
    }
}
