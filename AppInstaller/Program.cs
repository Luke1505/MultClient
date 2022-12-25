using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using Windows.Services.Store;
using Windows.System;

namespace Installer
{
    class Program
    {
        static void Main(string[] args)
        {
            if (args.Length == 0)
            {
                // No arguments were passed, so do nothing
                return;
            }
            //check if the argument startswith install
            if (args[0].StartsWith("install"))
            {
                string installid = args[0].Substring(7);

                // Install the program
                InstallProgram(installid);
            }
        }

        static async void InstallProgram(string installID)
        {
            //HERE GOES THE CODE TO GET THE PROGRAMS FROM THE DATABASE

            // Create a dictionary of programs, mapping names to file paths or app IDs and types
            Dictionary<string, (string FilePath, string Type)> programs = new Dictionary<string, (string, string)>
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

            // Get the file path or app ID and type of the program
            (string filePath, string type) = programs[installID];

            // Check the type of the program
            switch (type)
            {
                // Install an MSI file
                case "msi":
                    InstallMSI(filePath);
                    break;

                // Install an EXE file
                case "exe":
                    InstallEXE(filePath);
                    break;

                // Install an app from the Microsoft Store
                case "appx":
                    InstallAppFromMicrosoftStore(filePath);
                    break;
            }
        }

        static void InstallMSI(string filePath)
        {
            // Create a ProcessStartInfo with the "msiexec" command and the necessary arguments to install the MSI silently in the background
            ProcessStartInfo startInfo = new ProcessStartInfo("msiexec", $"/i \"{filePath}\" /qn /norestart /passive");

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

        static async void InstallAppFromMicrosoftStore(string appId)
        {
            // Get the StoreContext object
            StoreContext context = StoreContext.GetDefault();

            // Check if the app is already installed
            bool isInstalled = await context.IsAppInstalledAsync(appId);

            if (isInstalled)
            {
                // The app is already installed, so do nothing
                return;
            }

            // Get the app's StoreProduct object
            StoreProductResult result = await context.GetStoreProductForCurrentAppAsync();
            StoreProduct product = result.Product;

            // Install the app
            StoreAppLicense appLicense = await product.GetAppLicenseAsync();
            if (appLicense.IsActive)
            {
                await context.ReportConsumableFulfillmentAsync(appId, appLicense.Consumables[0].ConsumableId, 1);
                await context.RequestDownloadAndInstallStorePackageUpdatesAsync(new string[] { appId });
            }
        }

    }
}
