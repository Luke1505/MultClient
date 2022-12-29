using System.Collections.Generic;
using System.Diagnostics;
using System.IO;

namespace AppInstaller
{
    partial class Program
    {
        public class Installer
        {
            public Installer(string InstallerID) { }

            public static Task InstallProgram(string installID)
            {
                //FIXME RequestHandler.SendRequestAsync("programs");
                Dictionary<string, (string FilePath, string Type)> programs = RequestHandler
                    .SendRequestAsync("programs")
                    .Result;

                // Check if the filepath and type are gettable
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
                            return Task.CompletedTask;

                        // Install an EXE file
                        case "exe":
                            InstallEXE(filePath);
                            return Task.CompletedTask;

                        // Install an app from the Microsoft Store
                        case "appx":
                            InstallAppFromMicrosoftStore(filePath);
                            return Task.CompletedTask;
                    }
                }
                else
                {
                    Console.WriteLine("Key not found");
                    return Task.CompletedTask;
                }

                return Task.CompletedTask;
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
                Process? process = Process.Start(startInfo);
                if (process != null)
                {
                    // Wait for the process to finish
                    process.WaitForExit();
                }
            }
        }
    }
}
